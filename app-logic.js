$(document).ready(function(){
    const resultTemplate = '' + 
        '<div class="movieCard">' +
            '{{#poster_path}}<img src="http://image.tmdb.org/t/p/w154{{poster_path}}" alt="Poster for {{title}}">{{/poster_path}}' +
            '<span class="pseudolink" data-movieid="{{id}}">{{title}}</span>' +
        '</div>';

    const detailsTemplate = '' +
        '<div class="movieInfo">' +
        '{{#poster_path}}<img src="http://image.tmdb.org/t/p/w342{{poster_path}}" alt="Poster for {{title}}">{{/poster_path}}' +
        '<p><strong>Release Date: </strong>{{release_date}}</p>' +
        '<p><strong>Genres: </strong>{{#genres}}{{name}}, {{/genres}}</p>' +
        '<p><strong>Runtime: </strong> {{runtime}} minutes</p>' +
        '<p><strong>Overview: </strong> {{overview}}</p>' +
        '</div>';

    const genreSelectTemplate = '{{#genres}}<option value="{{id}}">{{name}}</option>{{/genres}}';

    $("#discoverySection").hide();
    $("#searchSection").hide();
    $("#detailsSection").hide();
    $("#watchlistSection").hide();

    const apiKey = "e5f9460ff739648de5e97797539929aa";
    let fromSearch = false;
    let fromWatchlist = false;
    let currentPage = 1;
    let watchlist = [];
    let watchlistData = JSON.parse(localStorage.getItem("watchlist"));
    if(watchlistData != null)
    {
        watchlist.push(...watchlistData);
    }
    let details_id;

    $.getJSON("https://api.themoviedb.org/3/movie/popular", {api_key: apiKey})
        .done(function(data){
            $.each(data.results, function(index, movie){
                $("#popularMovies").append(Mustache.render(resultTemplate, movie));
            })
        })
        .fail(function(jqXHR, textStatus, errorThrown){
            $("#statusMessage").empty();
            $("#statusMessage").append("<p class='error-message'>There was an error retrieving the results: "
                + textStatus + errorThrown + "</p>");
        });

    $.getJSON("https://api.themoviedb.org/3/genre/movie/list", {api_key: apiKey})
        .done(function(data){
            $("#genreSelect").append(Mustache.render(genreSelectTemplate, data));
        })
        .fail(function(jqXHR, textStatus, errorThrown){
            $("#statusMessage").empty();
            $("#statusMessage").append("<p class='error-message'>There was an error retrieving the results: "
                + textStatus + errorThrown + "</p>");
        });

    function search(){
        let searchURL = "https://api.themoviedb.org/3/search/movie";

        $.getJSON(searchURL, {api_key: apiKey, query: $("#searchInput").val(), page: currentPage})
        .done(function(data){
            $("#searchResults").empty();

            if(data.results.length == 0){
                $("#searchResults").append("<p>No results found.</p>");
            }

            $.each(data.results, function(index, movie){
                if($("#genreSelect").val() == "" || movie.genre_ids.includes(Number($("#genreSelect").val())))
                    $("#searchResults").append(Mustache.render(resultTemplate, movie));
            })

            if(currentPage == 1)
                $(".prev-page").hide();
            else
                $(".prev-page").show();

            if(currentPage < data.total_pages)
                $(".next-page").show();
            else
                $(".next-page").hide();
        })
        .fail(function(jqXHR, textStatus, errorThrown){
            $("#statusMessage").empty();
            $("#statusMessage").append("<p class='error-message'>There was an error retrieving the results: "
                + textStatus + errorThrown + "</p>");
        });

        fromSearch = true;
        $("#popularMovies").hide();
        $("#searchSection").show();
    }

    function getDetails(id){
        details_id = id;
        let searchURL = "https://api.themoviedb.org/3/movie/" + id;

        $.getJSON(searchURL, {api_key: apiKey})
        .done(function(data){
            $("#movieDetails").empty();

            $("#movieDetails").append(Mustache.render(detailsTemplate, data));
        })
        .fail(function(jqXHR, textStatus, errorThrown){
            $("#statusMessage").empty();
            $("#statusMessage").append("<p class='error-message'>There was an error retrieving the results: "
                + textStatus + errorThrown + "</p>");
        });

        
            if(watchlist != null && watchlist.includes(id)){
                $("#addToWatchlist").hide();
                $("#removeFromWatchlist").show();
            }
            else{
                $("#addToWatchlist").show();
                $("#removeFromWatchlist").hide();
            } 
        
        

        $("#watchlistSection").hide();
        $("#popularMovies").hide();
        $("#searchSection").hide();
        $("#detailsSection").show();
    }

    $("#searchButton").click(search);
    $("#searchResults").on("click", ".pseudolink", function(){
        getDetails( $(this).data("movieid") );
    });
    $("#popularMovies").on("click", ".pseudolink", function(){
        getDetails( $(this).data("movieid") );
    });
    $("#watchlistResults").on("click", ".pseudolink", function(){
        getDetails( $(this).data("movieid") );
    });
    $("#backToResults").click(function(){
        $("#detailsSection").hide();
        if(fromSearch){
            fromSearch = false;
            $("#searchSection").show();
        }
        else if(fromWatchlist){
            fromWatchlist = false;
            $("#watchlistSection").show();
        }
        else
            $("#popularMovies").show();
    });
    $("#showDiscovery").click(function(){
        $("#detailsSection").hide();
        $("#watchlistSection").hide();
        $("#discoverySection").show();
        $("#popularMovies").show();
    });
    $("#showWatchlist").click(function(){
        $("#detailsSection").hide();
        $("#popularMovies").hide();
        $("#searchSection").hide();
        $("#discoverySection").hide();

        $("#watchlistResults").empty();
        $.each(watchlist, function(index, id){
            $.getJSON("https://api.themoviedb.org/3/movie/" + id, {api_key: apiKey})
            .done(function(movie){
                $("#watchlistResults").append(Mustache.render(resultTemplate, movie));
            });
        });

        $("#watchlistSection").show();
    });
    $(".prev-page").click(function(){
        currentPage--;
        search();
    });
    $(".next-page").click(function(){
        currentPage++;
        search();
    });
    $("#addToWatchlist").on("click", function(){
        $("#addToWatchlist").hide();
        $("#removeFromWatchlist").show();
        watchlist.push(details_id);
        localStorage.setItem("watchlist", JSON.stringify(watchlist));
    });
    $("#removeFromWatchlist").click(function(){
        $("#addToWatchlist").show();
        $("#removeFromWatchlist").hide();
        watchlist.splice(watchlist.indexOf(details_id), 1);
        localStorage.setItem("watchlist", JSON.stringify(watchlist));
    });
});